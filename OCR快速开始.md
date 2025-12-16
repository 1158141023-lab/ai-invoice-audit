# OCR功能快速开始 🚀

## 3分钟配置指南

### 1️⃣ 获取百度OCR密钥（2分钟）

访问：https://console.bce.baidu.com/ai/#/ai/ocr/overview/index

1. 登录/注册百度AI账号
2. 创建应用，选择"增值税发票识别"
3. 复制 **API Key** 和 **Secret Key**

### 2️⃣ 配置项目（1分钟）

```bash
# 1. 复制配置文件
cp .env.example .env

# 2. 编辑 .env 文件，填入密钥
# VITE_BAIDU_OCR_API_KEY=你的API_Key
# VITE_BAIDU_OCR_SECRET_KEY=你的Secret_Key

# 3. 重启开发服务器
npm run dev
```

### 3️⃣ 开始使用

1. 访问"发票上传"页面
2. 上传发票图片（JPG/PNG）
3. 等待OCR自动识别（2-5秒）
4. 核对结果并提交

---

## 示例配置

### .env 文件示例
```env
# 百度AI OCR配置
VITE_BAIDU_OCR_API_KEY=abc123def456ghi789jkl
VITE_BAIDU_OCR_SECRET_KEY=XYZ789ABC456DEF123GHI
```

---

## 识别效果

✅ **自动识别**：
- 发票代码、发票号码
- 金额、税额、价税合计
- 购方/销方名称和税号
- 开票日期、开票内容

✅ **置信度**：
- 高置信度（≥90%）：绿色提示，可直接提交
- 低置信度（<90%）：黄色提示，建议编辑修正

---

## 常见问题

**Q: 提示"OCR服务未配置"？**  
A: 检查 `.env` 文件是否配置密钥，并重启服务器

**Q: 识别失败？**  
A: 确保上传的是清晰的JPG/PNG图片，大小<4MB

**Q: 免费额度是多少？**  
A: 新用户通常有50-500次/月免费额度

**Q: 支持PDF吗？**  
A: 当前仅支持图片格式，PDF需先转为图片

---

## 详细文档

查看完整配置说明：`OCR配置说明.md`

---

**配置完成后，立即体验智能OCR识别！** ✨
