# 风险企业管理模块开发文档

## 📋 模块概述

基于《规则配置表模板需求文档（更新版v4）》开发的风险企业管理模块，用于管理销售方企业的风险档案库，支持黑名单、灰名单、白名单和观察名单四种名单类型管理。

## 🎯 核心功能

### 1. 风险标签体系
- **预置14个系统标签**，涵盖6大风险分类：
  - 名单类型标签（4个）：黑名单、灰名单、白名单、观察名单
  - 业务风险标签（3个）：虚开发票、注销企业、关联交易
  - 合规风险标签（2个）：税务异常、工商异常
  - 行业特征标签（3个）：奢侈品商家、珠宝首饰商家、预付卡发行
  - 频次异常标签（1个）：高频被拒
  - 信用评级标签（1个）：失信被执行人

### 2. 风险企业名单管理
- 完整的企业信息管理（基本信息、风险信息、统计信息）
- 支持企业增删改查操作
- 自动计算综合风险评分
- 操作日志完整记录
- 命中记录追踪

### 3. 规则引擎集成
- 发票提交时自动检测销售方风险
- 根据名单类型自动执行审核动作：
  - 黑名单：自动拒绝
  - 灰名单：待定（需人工复核）
  - 白名单：简化审核流程
  - 观察名单：标记提醒
- 风险评分自动计入发票审核结果
- 关联记录自动生成

### 4. 监控看板
- 各名单类型企业数量统计
- 高频命中企业Top10
- 高拒绝率企业Top10
- 本月新增企业统计
- 待审核企业提醒
- 即将失效企业预警

## 📁 文件结构

```
ai-invoice-audit/
├── database/
│   ├── risk_enterprise_schema.sql      # 风险企业表结构
│   └── risk_enterprise_seed.sql        # 初始化数据
│
├── server/
│   └── src/
│       ├── controllers/
│       │   ├── riskEnterpriseController.js  # 风险企业控制器
│       │   └── invoiceController.js         # 更新：集成风险检测
│       ├── routes/
│       │   └── riskEnterpriseRoutes.js      # 风险企业路由
│       ├── scripts/
│       │   └── initRiskEnterprise.js        # 初始化脚本
│       └── index.js                         # 更新：注册路由
│
└── src/
    ├── pages/
    │   └── RiskEnterprisePage.tsx           # 风险企业管理页面
    ├── layouts/
    │   └── DashboardLayout.tsx              # 更新：添加菜单
    └── App.tsx                              # 更新：添加路由
```

## 🗄️ 数据库设计

### 核心数据表（4张）

#### 1. risk_tag_dictionary（风险标签字典表）
```sql
字段：tag_id, tag_code, tag_name, tag_category, risk_level, risk_score, 
      tag_color, auto_action, description, is_system_tag, is_enabled...
```

#### 2. risk_enterprise_list（风险企业名单表）
```sql
字段：enterprise_id, enterprise_name, unified_credit_code, taxpayer_id,
      list_type, risk_tags, risk_level, risk_score, risk_description,
      hit_count, rejection_count, added_by, status, effective_date...
```

#### 3. risk_enterprise_log（风险企业操作日志表）
```sql
字段：log_id, enterprise_id, operation_type, operation_detail,
      before_data, after_data, operator, operation_time, operation_reason...
```

#### 4. risk_enterprise_relation（风险企业关联记录表）
```sql
字段：relation_id, enterprise_id, invoice_id, relation_type,
      invoice_amount, handle_result, relation_date...
```

### invoices表扩展
新增风险检测字段：
```sql
- supplier_in_risk_list: 销售方是否在风险名单
- supplier_risk_list_type: 销售方名单类型  
- supplier_risk_tags: 销售方风险标签（JSON）
- supplier_risk_score: 销售方风险评分
- supplier_risk_level: 销售方风险等级
```

## 🔌 API 接口

### 风险企业管理

#### 获取风险企业列表
```http
GET /api/risk-enterprises
Query参数：
  - listType: 名单类型筛选
  - riskLevel: 风险等级筛选
  - riskTags: 风险标签筛选（支持多选）
  - status: 状态筛选
  - search: 关键词搜索
  - page, limit: 分页
  - sortBy, sortOrder: 排序
```

#### 获取企业详情
```http
GET /api/risk-enterprises/:id
返回：企业信息、操作日志、关联记录
```

#### 创建风险企业
```http
POST /api/risk-enterprises
权限：admin、auditor
Body：企业信息、风险标签、风险描述等
```

#### 更新风险企业
```http
PUT /api/risk-enterprises/:id
权限：admin、auditor
Body：需要更新的字段
```

#### 删除风险企业
```http
DELETE /api/risk-enterprises/:id
权限：仅admin
```

#### 获取风险标签列表
```http
GET /api/risk-enterprises/tags/list
Query参数：category, isEnabled
```

#### 获取统计数据
```http
GET /api/risk-enterprises/statistics
返回：各类统计信息和Top榜单
```

## 🚀 部署步骤

### 1. 初始化风险企业模块

```bash
# 进入后端目录
cd server

# 运行初始化脚本
npm run init-risk
```

执行结果：
- ✅ 创建4张风险企业相关表
- ✅ 插入14个预置风险标签
- ✅ 插入6家示例企业数据
- ✅ 扩展invoices表字段

### 2. 重启后端服务

```bash
# 停止现有服务（Ctrl+C）

# 重新启动
npm run dev
```

### 3. 访问前端页面

打开浏览器访问：http://localhost:3000/risk-enterprises

## 🧪 功能测试

### 测试场景1：查看风险企业列表
1. 登录系统
2. 点击侧边栏"系统设置" > "风险企业管理"
3. 查看统计卡片显示正确
4. 查看企业列表显示6家示例企业
5. 测试筛选功能（按名单类型、风险等级）
6. 测试搜索功能

### 测试场景2：风险企业自动检测
1. 创建一张新发票，销售方名称为"北京XX科技有限公司"（黑名单企业）
2. 提交发票
3. 查看审核结果：应自动拒绝
4. 查看审核日志：应包含"销售方为黑名单企业"的异常原因
5. 查看发票的supplier_risk_*字段：应已填充风险信息
6. 查看风险企业的hit_count和rejection_count：应已更新
7. 查看风险企业关联记录表：应有新记录

### 测试场景3：操作日志记录
1. 编辑某个风险企业信息
2. 查看该企业的操作日志
3. 验证日志包含：操作类型、操作人、操作时间、变更内容

## 📊 数据示例

### 预置风险标签（14个）

| 标签代码 | 标签名称 | 分类 | 风险分值 | 自动动作 |
|---------|---------|------|---------|---------|
| BLACKLIST | 黑名单 | 名单类型 | 90 | 自动拒绝 |
| GREYLIST | 灰名单 | 名单类型 | 60 | 待定 |
| WHITELIST | 白名单 | 名单类型 | 10 | 无动作 |
| WATCHLIST | 观察名单 | 名单类型 | 50 | 标记提醒 |
| FAKE_INVOICE | 虚开发票 | 业务风险 | 95 | 自动拒绝 |
| CANCELLED_COMPANY | 注销企业 | 业务风险 | 85 | 自动拒绝 |
| ... | ... | ... | ... | ... |

### 示例企业（6家）

| 企业名称 | 名单类型 | 风险评分 | 状态 |
|---------|---------|---------|------|
| 北京XX科技有限公司 | 黑名单 | 90 | 生效 |
| 上海YY贸易有限公司 | 黑名单 | 85 | 生效 |
| 深圳ZZ珠宝有限公司 | 灰名单 | 65 | 生效 |
| 广州AA服饰有限公司 | 灰名单 | 60 | 生效 |
| 北京优质办公用品有限公司 | 白名单 | 15 | 生效 |
| 成都BB信息技术有限公司 | 观察名单 | 50 | 生效 |

## 🔐 权限控制

| 角色 | 查看列表 | 查看详情 | 新增企业 | 编辑企业 | 删除企业 | 标签管理 |
|-----|---------|---------|---------|---------|---------|---------|
| **基础财务** | ✓ | ✓ | ✗ | ✗ | ✗ | ✗ |
| **财务主管** | ✓ | ✓ | ✗ | ✗ | ✗ | ✗ |
| **审核员** | ✓ | ✓ | ✓ | ✓ | ✗ | ✓ |
| **系统管理员** | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |

## 🎨 前端页面

### 风险企业列表页
- 统计卡片：黑/灰/白/观察名单数量
- 筛选搜索：名单类型、风险等级、关键词
- 企业列表表格：
  - 企业名称+信用代码
  - 名单类型（彩色标签）
  - 主要风险标签
  - 风险等级+评分
  - 命中/拒绝次数
  - 添加时间
  - 操作按钮（详情/编辑/日志）

### 企业详情页（待开发）
- 基础信息卡片
- 风险概览卡片
- 统计数据卡片
- 关联记录Tab
- 操作日志Tab

### 风险标签管理页（待开发）
- 标签列表
- 新增/编辑标签
- 启用/禁用标签

## 📝 代码要点

### 1. 风险检测函数
```javascript
// server/src/controllers/riskEnterpriseController.js
export const checkSupplierRisk = async (supplierName, unifiedCreditCode) => {
  // 查询风险企业名单
  // 更新命中次数
  // 返回风险数据
}
```

### 2. AI审核集成
```javascript
// server/src/controllers/invoiceController.js
async function performAIReview(invoiceId) {
  // 1. 风险企业检测
  const riskCheck = await checkSupplierRisk(...)
  
  // 2. 根据名单类型决定审核结果
  if (riskData.listTypeCode === 'BLACKLIST') {
    status = 'rejected'
  }
  
  // 3. 记录关联关系
  // 4. 更新企业拒绝次数
}
```

### 3. 前端表格渲染
```tsx
// src/pages/RiskEnterprisePage.tsx
<Table>
  <TableHeader>...</TableHeader>
  <TableBody>
    {mockRiskEnterprises.map((enterprise) => (
      <TableRow key={enterprise.enterprise_id}>
        <TableCell>...</TableCell>
      </TableRow>
    ))}
  </TableBody>
</Table>
```

## 🔧 扩展建议

### 短期优化（1-2周）
1. ✅ 实现企业详情页
2. ✅ 实现新增/编辑企业表单页
3. ✅ 实现风险标签管理页
4. ✅ 添加批量导入导出功能
5. ✅ 实现监控看板页面

### 中期优化（1个月）
1. 对接企业信息查询API（企查查/天眼查）
2. 自动同步企业经营状态
3. 实现自动监控预警
4. 添加风险评分算法优化
5. 实现审批流程（重要企业需复核）

### 长期优化（3个月）
1. 机器学习模型：基于历史数据预测风险
2. 实时风险监控：监听工商、税务数据变化
3. 关联分析：发现企业关联关系
4. 风险传导分析：评估风险影响范围
5. 大数据分析：行业风险趋势分析

## ❓ 常见问题

### Q1：如何重新初始化风险企业数据？
```bash
# 先删除相关表（谨慎操作）
# 然后重新运行初始化脚本
npm run init-risk
```

### Q2：如何添加自定义风险标签？
通过API或前端标签管理页面添加，设置 `is_system_tag = false`

### Q3：风险评分如何计算？
取企业所有风险标签中的最高分值作为综合风险评分

### Q4：如何处理误判的风险企业？
1. 编辑企业信息，调整名单类型或禁用
2. 操作会记录在日志中，可追溯
3. 建议先移至观察名单而非直接删除

### Q5：命中次数和拒绝次数的区别？
- 命中次数：发票提交时匹配到该企业的次数
- 拒绝次数：最终被拒绝的发票数量（包括AI自动拒绝和人工拒绝）

## 📞 技术支持

如有问题或建议，请联系开发团队。

---

**文档版本**: v1.0  
**最后更新**: 2025-11-27  
**开发状态**: ✅ 核心功能已完成，前端详情页面待完善
