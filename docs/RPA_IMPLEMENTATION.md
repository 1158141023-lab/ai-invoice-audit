# 电子税务局 RPA 自动化实现方案

## 概述

实现电子税务局进项发票的自动查询、导出和 PDF 批量下载功能。

## 技术栈

### 前端
- ✅ React + TypeScript
- ✅ Zustand 状态管理
- ✅ 已实现的组件：
  - `ETaxRpaDialog.tsx` - RPA 任务配置界面
  - `etaxRpaService.ts` - RPA 服务接口

### 后端（需要实现）
- **推荐方案**: Node.js + Puppeteer/Playwright
- **备选方案**: Python + Selenium

## 后端实现步骤

### 1. 安装依赖

```bash
# Node.js 方案
npm install puppeteer
npm install puppeteer-extra puppeteer-extra-plugin-stealth

# 或 Playwright 方案（推荐）
npm install playwright
npx playwright install chromium
```

### 2. 创建 RPA 服务

```typescript
// backend/src/services/etaxRpaService.ts

import { chromium, Browser, Page } from 'playwright';

interface ETaxRpaConfig {
  province: string;
  taxId: string;
  password: string;  // 从登录状态获取或用户输入
  startDate: string;
  endDate: string;
  invoiceType: 'input' | 'output';
  autoDownloadPdf: boolean;
}

class ETaxRpaAutomation {
  private browser: Browser | null = null;
  private page: Page | null = null;

  /**
   * 初始化浏览器
   */
  async initialize() {
    this.browser = await chromium.launch({
      headless: false,  // 开发时设为 false 可见过程
      slowMo: 100,      // 减慢操作速度，更像真人
    });
    this.page = await this.browser.newPage();
  }

  /**
   * 登录电子税务局
   */
  async login(province: string, taxId: string, password: string) {
    if (!this.page) throw new Error('Browser not initialized');

    // 不同省份的电子税务局URL不同
    const etaxUrl = this.getETaxUrl(province);
    
    await this.page.goto(etaxUrl);
    
    // 填写登录表单（具体选择器需要根据实际页面调整）
    await this.page.fill('#taxNo', taxId);
    await this.page.fill('#password', password);
    await this.page.click('#loginBtn');
    
    // 等待登录成功
    await this.page.waitForNavigation({ timeout: 30000 });
  }

  /**
   * 导航到发票查询页面
   */
  async navigateToInvoiceQuery() {
    if (!this.page) throw new Error('Page not initialized');

    // 点击"发票管理" -> "发票查询"
    await this.page.click('text=发票管理');
    await this.page.click('text=发票查询');
    await this.page.waitForTimeout(2000);
  }

  /**
   * 查询发票
   */
  async queryInvoices(config: ETaxRpaConfig) {
    if (!this.page) throw new Error('Page not initialized');

    // 选择发票类型
    if (config.invoiceType === 'input') {
      await this.page.click('text=进项发票');
    }

    // 填写查询条件
    await this.page.fill('#startDate', config.startDate);
    await this.page.fill('#endDate', config.endDate);
    
    // 点击查询按钮
    await this.page.click('#queryBtn');
    
    // 等待结果加载
    await this.page.waitForSelector('.invoice-list', { timeout: 10000 });
  }

  /**
   * 导出发票列表（Excel）
   */
  async exportInvoiceList() {
    if (!this.page) throw new Error('Page not initialized');

    // 点击导出按钮
    const [download] = await Promise.all([
      this.page.waitForEvent('download'),
      this.page.click('text=导出')
    ]);

    // 保存文件
    const filePath = `./downloads/invoices_${Date.now()}.xlsx`;
    await download.saveAs(filePath);
    
    return filePath;
  }

  /**
   * 获取发票列表数据
   */
  async getInvoiceList() {
    if (!this.page) throw new Error('Page not initialized');

    // 从表格中提取数据
    const invoices = await this.page.$$eval('.invoice-row', rows => {
      return rows.map(row => ({
        code: row.querySelector('.invoice-code')?.textContent || '',
        number: row.querySelector('.invoice-number')?.textContent || '',
        amount: row.querySelector('.amount')?.textContent || '',
        // ... 其他字段
      }));
    });

    return invoices;
  }

  /**
   * 下载单张发票 PDF
   */
  async downloadInvoicePdf(invoiceCode: string, invoiceNumber: string) {
    if (!this.page) throw new Error('Page not initialized');

    // 点击发票行的"查看"按钮
    await this.page.click(`tr[data-code="${invoiceCode}"] .view-btn`);
    
    // 等待PDF查看页面加载
    await this.page.waitForSelector('.pdf-viewer', { timeout: 5000 });
    
    // 点击下载按钮
    const [download] = await Promise.all([
      this.page.waitForEvent('download'),
      this.page.click('.download-pdf-btn')
    ]);

    // 保存 PDF
    const filePath = `./downloads/pdf/${invoiceCode}_${invoiceNumber}.pdf`;
    await download.saveAs(filePath);
    
    return filePath;
  }

  /**
   * 批量下载发票 PDF
   */
  async batchDownloadPdfs(invoices: any[], onProgress?: (current: number, total: number) => void) {
    const results = [];
    
    for (let i = 0; i < invoices.length; i++) {
      try {
        const filePath = await this.downloadInvoicePdf(
          invoices[i].code,
          invoices[i].number
        );
        
        results.push({
          ...invoices[i],
          pdfPath: filePath,
          status: 'success'
        });
        
        onProgress?.(i + 1, invoices.length);
        
        // 延迟，避免请求过快
        await this.page?.waitForTimeout(1000);
      } catch (error) {
        results.push({
          ...invoices[i],
          status: 'failed',
          error: error.message
        });
      }
    }
    
    return results;
  }

  /**
   * 关闭浏览器
   */
  async close() {
    await this.browser?.close();
  }

  /**
   * 获取不同省份的电子税务局URL
   */
  private getETaxUrl(province: string): string {
    const urls: Record<string, string> = {
      '北京': 'https://etax.beijing.chinatax.gov.cn/',
      '上海': 'https://etax.shanghai.chinatax.gov.cn/',
      '广东': 'https://etax.guangdong.chinatax.gov.cn/',
      '江苏': 'https://etax.jiangsu.chinatax.gov.cn/',
      '浙江': 'https://etax.zhejiang.chinatax.gov.cn/',
      // ... 其他省份
    };
    return urls[province] || urls['北京'];
  }
}

export default ETaxRpaAutomation;
```

### 3. 创建 API 接口

```typescript
// backend/src/routes/etaxRpa.ts

import express from 'express';
import ETaxRpaAutomation from '../services/etaxRpaService';

const router = express.Router();

// 任务状态存储（生产环境使用 Redis 或数据库）
const taskMap = new Map();

/**
 * 创建 RPA 任务
 */
router.post('/tasks', async (req, res) => {
  const config = req.body;
  const taskId = `RPA-${Date.now()}`;

  // 创建任务记录
  taskMap.set(taskId, {
    taskId,
    status: 'pending',
    progress: 0,
    config,
    startTime: new Date().toISOString()
  });

  // 异步执行 RPA 任务
  executeRpaTask(taskId, config);

  res.json({ taskId });
});

/**
 * 查询任务状态
 */
router.get('/tasks/:taskId/status', (req, res) => {
  const { taskId } = req.params;
  const task = taskMap.get(taskId);

  if (!task) {
    return res.status(404).json({ error: 'Task not found' });
  }

  res.json(task);
});

/**
 * 获取任务查询到的发票列表
 */
router.get('/tasks/:taskId/invoices', (req, res) => {
  const { taskId } = req.params;
  const task = taskMap.get(taskId);

  if (!task) {
    return res.status(404).json({ error: 'Task not found' });
  }

  res.json(task.invoices || []);
});

/**
 * 取消任务
 */
router.post('/tasks/:taskId/cancel', (req, res) => {
  const { taskId } = req.params;
  const task = taskMap.get(taskId);

  if (!task) {
    return res.status(404).json({ error: 'Task not found' });
  }

  task.status = 'cancelled';
  res.json({ message: 'Task cancelled' });
});

/**
 * 执行 RPA 任务（异步）
 */
async function executeRpaTask(taskId: string, config: any) {
  const task = taskMap.get(taskId);
  const rpa = new ETaxRpaAutomation();

  try {
    // 更新状态
    task.status = 'running';
    task.currentStep = '初始化浏览器...';
    task.progress = 5;

    // 1. 初始化
    await rpa.initialize();

    // 2. 登录
    task.currentStep = '登录电子税务局...';
    task.progress = 10;
    await rpa.login(config.province, config.taxId, config.password);

    // 3. 导航到查询页面
    task.currentStep = '导航到发票查询页面...';
    task.progress = 20;
    await rpa.navigateToInvoiceQuery();

    // 4. 查询发票
    task.currentStep = '查询发票数据...';
    task.progress = 30;
    await rpa.queryInvoices(config);

    // 5. 获取发票列表
    task.currentStep = '提取发票列表...';
    task.progress = 50;
    const invoices = await rpa.getInvoiceList();
    task.invoices = invoices;
    task.totalCount = invoices.length;

    // 6. 导出 Excel
    task.currentStep = '导出发票列表...';
    task.progress = 60;
    const excelPath = await rpa.exportInvoiceList();
    task.excelPath = excelPath;

    // 7. 批量下载 PDF
    if (config.autoDownloadPdf) {
      task.currentStep = '批量下载发票PDF...';
      
      const results = await rpa.batchDownloadPdfs(invoices, (current, total) => {
        task.progress = 60 + (current / total) * 35;
        task.downloadedCount = current;
        task.currentStep = `正在下载第 ${current}/${total} 张发票PDF...`;
      });

      task.invoices = results;
    }

    // 完成
    task.status = 'completed';
    task.progress = 100;
    task.currentStep = '任务完成';
    task.endTime = new Date().toISOString();

  } catch (error) {
    task.status = 'failed';
    task.error = error.message;
    task.endTime = new Date().toISOString();
  } finally {
    await rpa.close();
  }
}

export default router;
```

### 4. 在主应用中注册路由

```typescript
// backend/src/app.ts

import express from 'express';
import etaxRpaRouter from './routes/etaxRpa';

const app = express();

app.use(express.json());
app.use('/api/etax-rpa', etaxRpaRouter);

app.listen(3001, () => {
  console.log('RPA Server running on port 3001');
});
```

## 前端集成

前端已实现的功能：
- ✅ `ETaxRpaDialog` - 用户配置界面
- ✅ `etaxRpaService` - API 调用封装
- ✅ 票据归集页面集成

只需将 `etaxRpaService.ts` 中的 mock 方法替换为真实 API 调用即可。

## 关键技术要点

### 1. 登录保持
- 使用已有的电子税务局登录状态
- 或在 RPA 任务中重新登录

### 2. 反爬虫对策
```typescript
// 使用 puppeteer-extra-plugin-stealth
import puppeteer from 'puppeteer-extra';
import StealthPlugin from 'puppeteer-extra-plugin-stealth';

puppeteer.use(StealthPlugin());
```

### 3. 验证码处理
- 图形验证码：使用 OCR 识别（tesseract.js）
- 滑块验证码：使用 AI 模型识别
- 短信验证码：需要人工介入

### 4. 错误处理
- 网络超时重试
- 页面加载失败重试
- 登录失效重新登录

### 5. 性能优化
- 使用任务队列（Bull/Agenda）
- 限制并发任务数
- PDF 下载使用流式处理

## 部署建议

### 开发环境
```bash
# 本地运行
npm run dev
```

### 生产环境
```bash
# Docker 部署
FROM node:18
RUN npx playwright install-deps
RUN npx playwright install chromium

COPY . /app
WORKDIR /app
RUN npm install
CMD ["npm", "start"]
```

### 安全建议
1. 加密存储用户密码
2. 使用 HTTPS 传输
3. 限制 RPA 任务频率
4. 记录操作日志

## 测试方案

### 单元测试
```typescript
describe('ETaxRpaAutomation', () => {
  it('should login successfully', async () => {
    const rpa = new ETaxRpaAutomation();
    await rpa.initialize();
    await rpa.login('北京', 'test-taxid', 'password');
    // ... assertions
  });
});
```

### 集成测试
使用真实账号在测试环境验证完整流程

## 注意事项

⚠️ **法律合规**
- 确保有权访问电子税务局
- 遵守网站使用条款
- 不要过度频繁请求

⚠️ **数据安全**
- 妥善保管登录凭证
- 加密存储敏感数据
- 定期审计访问日志

⚠️ **稳定性**
- 网站更新可能导致选择器失效
- 需要定期维护更新
- 准备降级方案（手工操作）

## 后续优化

1. **智能识别**：使用 AI 自动适应页面变化
2. **多账号支持**：支持多个企业并发采集
3. **增量同步**：只同步新增发票
4. **数据校验**：自动对比 OCR 识别结果
5. **报警机制**：任务失败及时通知

## 相关资源

- [Playwright 文档](https://playwright.dev/)
- [Puppeteer 文档](https://pptr.dev/)
- [电子税务局开发指南](https://etax.chinatax.gov.cn/)
