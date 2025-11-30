# 审核规则配置页面文档

## 📄 页面概览

审核规则配置模块包含2个主要页面：

1. **规则列表页面** - RuleConfigPage
2. **规则新增/编辑页面** - RuleFormPage

---

## 1. 审核规则列表页 (RuleConfigPage)

### 路由
- **路径**: `/rules`
- **文件**: `src/pages/RuleConfigPage.tsx`

### 功能特性

#### 规则列表显示
| 列名 | 说明 |
|------|------|
| 规则分类 | Badge标签显示 |
| 规则名称 | 规则的名称标识 |
| 描述 | 规则的详细说明（截断显示） |
| 优先级 | 数字，0-100 |
| 状态 | 启用/禁用（带颜色标签） |
| 创建人 | 创建规则的用户名 |

#### 操作按钮
- **编辑** (Edit): 跳转到编辑页面
- **复制** (Copy): 复制规则创建新规则（待实现）
- **删除** (Trash): 删除规则（需确认）

#### 页面操作
- **新增规则**: 右上角按钮，跳转到新增页面

---

## 2. 审核规则新增/编辑页 (RuleFormPage)

### 路由
- **新增**: `/rules/new`
- **编辑**: `/rules/edit/:id`
- **文件**: `src/pages/RuleFormPage.tsx`

### 表单结构

#### 1️⃣ 基本信息

```
规则分类 * (下拉选择)
├─ 金额验证
├─ 信息完整性
├─ 业务合规
├─ 风险控制
└─ 税务合规

规则类型 * (下拉选择)
├─ basic     - 基础规则：基本的发票信息验证
├─ amount    - 金额规则：金额相关的审核规则
├─ info      - 信息规则：发票信息完整性检查
├─ business  - 业务规则：业务逻辑相关规则
└─ compliance - 合规规则：合规性检查规则

规则名称 * (文本输入)
示例：大额发票检查、销售方风险检测

规则描述 * (多行文本)
详细描述规则的目的和应用场景
```

#### 2️⃣ 规则条件 (核心功能)

**条件配置器**：动态添加/删除条件，所有条件需同时满足（AND逻辑）

##### 可选字段
| 字段 | 字段名 | 数据类型 |
|------|--------|---------|
| 发票金额 | amount | number |
| 税额 | tax_amount | number |
| 购买方名称 | purchaser_name | string |
| 销售方名称 | seller_name | string |
| 销售方税号 | seller_tax_id | string |
| 开票日期 | issue_date | date |
| 发票类型 | invoice_type | string |
| 销售方在风险名单 | supplier_in_risk_list | boolean |
| 销售方风险等级 | supplier_risk_level | string |
| 销售方风险评分 | supplier_risk_score | number |

##### 操作符（按数据类型）

**数字类型 (number)**:
- `gt` - 大于 (>)
- `gte` - 大于等于 (≥)
- `lt` - 小于 (<)
- `lte` - 小于等于 (≤)
- `eq` - 等于 (=)
- `ne` - 不等于 (≠)
- `between` - 介于之间

**字符串类型 (string)**:
- `eq` - 等于
- `ne` - 不等于
- `contains` - 包含
- `not_contains` - 不包含
- `starts_with` - 开头是
- `ends_with` - 结尾是
- `regex` - 正则匹配

**布尔类型 (boolean)**:
- `eq` - 等于 (true/false)

**日期类型 (date)**:
- `gt` - 晚于
- `lt` - 早于
- `eq` - 等于
- `between` - 介于之间

##### 条件卡片UI
```
┌─────────────────────────────────────────────────────┐
│ [1]  [字段选择 ▼]  [操作符 ▼]  [值输入]  [×]        │
│                                                      │
│      条件描述：发票金额 大于 (>) 50000               │
└─────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────┐
│ [2]  [字段选择 ▼]  [操作符 ▼]  [值输入]  [×]        │
│                                                      │
│      条件描述：销售方在风险名单 等于 是/True          │
└─────────────────────────────────────────────────────┘

[+ 添加条件]
```

#### 3️⃣ 触发动作

选择规则条件满足时的处理方式：

| 动作 | 说明 | 颜色 | 影响 |
|------|------|------|------|
| **标记提醒** (flag) | 标记但不影响审核 | 蓝色 | 最轻 |
| **人工复核** (review) | 转入人工审核队列 | 橙色 | 中等 |
| **自动拒绝** (reject) | 直接拒绝发票 | 红色 | 最重 |
| **自动通过** (approve) | 直接通过发票 | 绿色 | 放行 |

**UI设计**：4个大按钮，当前选中的显示对应颜色背景

```
┌──────────────┬──────────────┐
│ 标记提醒     │ 人工复核     │
│ 标记但不影响 │ 转入审核队列 │
└──────────────┴──────────────┘
┌──────────────┬──────────────┐
│ 自动拒绝     │ 自动通过     │
│ 直接拒绝发票 │ 直接通过发票 │
└──────────────┴──────────────┘
```

#### 4️⃣ 其他设置

**优先级**：
- 范围：0-100
- 数值越大优先级越高
- 可视化进度条显示
- 拖动或输入调整

```
优先级 (0-100，数值越大优先级越高)
[输入框: 50]

[==================50%===============] 50
```

**规则状态**：
- 启用 ✅ - 规则生效
- 禁用 ⭕ - 规则不生效

---

## 🎨 UI/UX 设计

### 表单验证

**实时验证**：
- ✅ 规则分类必选
- ✅ 规则名称必填
- ✅ 规则描述必填
- ✅ 至少添加一个条件
- ✅ 所有条件的值必须填写

**错误提示**：
- 顶部红色警告卡片
- 显示具体错误信息
- 引导用户修正

### 条件配置器特点

#### 智能联动
1. 选择字段 → 自动更新数据类型
2. 数据类型变化 → 自动更新可用操作符
3. 操作符变化 → 输入框类型自适应
4. 布尔类型 → 显示下拉选择 (是/否)

#### 用户友好
- 序号标识：彩色圆圈编号
- 条件描述：实时生成中文描述
- 删除确认：一键删除条件
- 空状态提示：无条件时显示引导

### 响应式布局
- 基本信息：2列Grid布局
- 条件配置：3列Grid (字段/操作符/值)
- 触发动作：2×2 Grid按钮
- 其他设置：2列Grid布局

---

## 🔄 数据流

### 新增规则流程
```
用户填写表单
  ↓
添加多个条件
  ↓
选择触发动作
  ↓
设置优先级
  ↓
点击"创建规则"
  ↓
表单验证
  ↓
构建JSON数据 {
  category: "金额验证",
  name: "大额发票检查",
  ruleType: "amount",
  priority: 80,
  isActive: true,
  action: "review",
  conditions: [
    {
      field: "amount",
      operator: "gt",
      value: "50000",
      dataType: "number"
    }
  ]
}
  ↓
API POST /api/rules
  ↓
返回列表页
```

### 编辑规则流程
```
列表点击编辑
  ↓
RuleFormPage (带id参数)
  ↓
加载规则数据 GET /api/rules/:id
  ↓
解析JSON条件
  ↓
填充表单
  ↓
用户修改
  ↓
点击"保存修改"
  ↓
API PUT /api/rules/:id
  ↓
返回列表页
```

---

## 📝 规则示例

### 示例1：大额发票人工复核
```json
{
  "category": "金额验证",
  "name": "大额发票人工复核",
  "description": "金额超过5万元的发票需要转入人工复核",
  "ruleType": "amount",
  "priority": 80,
  "isActive": true,
  "action": "review",
  "conditions": [
    {
      "field": "amount",
      "operator": "gt",
      "value": "50000",
      "dataType": "number"
    }
  ]
}
```

### 示例2：风险企业自动拒绝
```json
{
  "category": "风险控制",
  "name": "黑名单企业自动拒绝",
  "description": "销售方在黑名单中的发票自动拒绝",
  "ruleType": "business",
  "priority": 100,
  "isActive": true,
  "action": "reject",
  "conditions": [
    {
      "field": "supplier_in_risk_list",
      "operator": "eq",
      "value": "true",
      "dataType": "boolean"
    },
    {
      "field": "supplier_risk_level",
      "operator": "eq",
      "value": "高风险",
      "dataType": "string"
    }
  ]
}
```

### 示例3：高风险评分人工复核
```json
{
  "category": "风险控制",
  "name": "高风险评分复核",
  "description": "销售方风险评分超过80分需人工复核",
  "ruleType": "business",
  "priority": 90,
  "isActive": true,
  "action": "review",
  "conditions": [
    {
      "field": "supplier_risk_score",
      "operator": "gte",
      "value": "80",
      "dataType": "number"
    }
  ]
}
```

### 示例4：关键字检测
```json
{
  "category": "信息完整性",
  "name": "敏感企业名称检测",
  "description": "销售方名称包含敏感关键词的发票",
  "ruleType": "info",
  "priority": 70,
  "isActive": true,
  "action": "flag",
  "conditions": [
    {
      "field": "seller_name",
      "operator": "contains",
      "value": "珠宝",
      "dataType": "string"
    }
  ]
}
```

---

## 🔧 技术实现

### 状态管理
```typescript
interface RuleCondition {
  id: string;           // 条件唯一ID
  field: string;        // 字段名
  operator: string;     // 操作符
  value: string;        // 值
  dataType: string;     // 数据类型
}

const [formData, setFormData] = useState({
  category: '',
  name: '',
  description: '',
  ruleType: 'basic',
  priority: 50,
  isActive: true,
  action: 'flag',
  conditions: [] as RuleCondition[],
});
```

### 动态操作符
```typescript
const getOperators = (dataType: string) => {
  switch (dataType) {
    case 'number':
      return [
        { value: 'gt', label: '大于 (>)' },
        // ...更多操作符
      ];
    case 'string':
      return [
        { value: 'eq', label: '等于' },
        // ...更多操作符
      ];
    // ...其他类型
  }
};
```

### 字段联动
```typescript
const handleFieldChange = (conditionId: string, field: string) => {
  const selectedField = availableFields.find(f => f.value === field);
  if (selectedField) {
    updateCondition(conditionId, {
      field,
      dataType: selectedField.dataType,
      operator: getOperators(selectedField.dataType)[0]?.value,
      value: '',
    });
  }
};
```

### 条件描述生成
```typescript
const getConditionDescription = (condition: RuleCondition) => {
  const field = availableFields.find(f => f.value === condition.field);
  const operator = getOperators(condition.dataType).find(
    op => op.value === condition.operator
  );
  return `${field?.label} ${operator?.label} ${condition.value}`;
};
```

---

## 🎯 使用场景

### 场景1：配置大额发票审核规则

**需求**：金额超过5万元的发票需要人工复核

**操作步骤**：
1. 点击"新增规则"
2. 选择分类：金额验证
3. 输入名称：大额发票人工复核
4. 输入描述：金额超过5万元的发票需要转入人工复核
5. 选择类型：amount (金额规则)
6. 添加条件：
   - 字段：发票金额
   - 操作符：大于 (>)
   - 值：50000
7. 选择动作：人工复核
8. 设置优先级：80
9. 状态：启用
10. 点击"创建规则"

### 场景2：配置风险企业拦截规则

**需求**：黑名单企业的发票自动拒绝

**操作步骤**：
1. 点击"新增规则"
2. 选择分类：风险控制
3. 输入名称：黑名单企业自动拒绝
4. 选择类型：business (业务规则)
5. 添加条件1：
   - 字段：销售方在风险名单
   - 操作符：等于
   - 值：是/True
6. 添加条件2：
   - 字段：销售方风险等级
   - 操作符：等于
   - 值：高风险
7. 选择动作：自动拒绝
8. 设置优先级：100 (最高)
9. 点击"创建规则"

### 场景3：编辑现有规则

**需求**：调整大额发票的阈值从5万改为10万

**操作步骤**：
1. 在列表找到"大额发票人工复核"规则
2. 点击"编辑"按钮
3. 修改条件中的值：50000 → 100000
4. 查看条件描述更新：发票金额 大于 (>) 100000
5. 点击"保存修改"
6. 返回列表页，规则已更新

---

## ⚡ 高级功能（待开发）

### 短期计划
1. [ ] 规则复制功能
2. [ ] 批量启用/禁用
3. [ ] 规则测试功能（模拟数据验证）
4. [ ] 规则导入/导出

### 中期计划
1. [ ] OR逻辑支持（条件组）
2. [ ] 条件嵌套（复杂规则）
3. [ ] 规则版本管理
4. [ ] 规则生效时间段

### 长期计划
1. [ ] 可视化规则编排（拖拽）
2. [ ] 规则冲突检测
3. [ ] 规则性能优化建议
4. [ ] AI辅助规则生成

---

## 🐛 常见问题

### Q1: 如何设置多个条件？
**A**: 点击"添加条件"按钮，每个条件独立配置。所有条件必须同时满足（AND关系）。

### Q2: 优先级如何影响规则执行？
**A**: 数值越大优先级越高。当多个规则同时触发时，优先执行高优先级规则的动作。

### Q3: 规则条件的值可以使用变量吗？
**A**: 当前版本仅支持固定值。未来版本将支持变量和动态值。

### Q4: 如何测试规则是否正确？
**A**: 建议先设置为"标记提醒"动作进行测试，确认无误后再改为"自动拒绝"等强制动作。

### Q5: 可以设置规则生效时间吗？
**A**: 当前版本通过"启用/禁用"状态控制。定时生效功能在开发计划中。

---

## 📊 数据库结构

### audit_rules 表
```sql
CREATE TABLE audit_rules (
    id VARCHAR(36) PRIMARY KEY,
    category VARCHAR(50) NOT NULL,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    rule_type ENUM('basic', 'amount', 'info', 'business', 'compliance'),
    priority INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    conditions JSON,              -- 规则条件（数组）
    action VARCHAR(50),          -- 触发动作
    created_by VARCHAR(36),
    created_at TIMESTAMP,
    updated_at TIMESTAMP
);
```

### conditions JSON 结构
```json
[
  {
    "id": "1638123456789",
    "field": "amount",
    "operator": "gt",
    "value": "50000",
    "dataType": "number"
  },
  {
    "id": "1638123456790",
    "field": "supplier_in_risk_list",
    "operator": "eq",
    "value": "true",
    "dataType": "boolean"
  }
]
```

---

## 🔐 权限控制

| 操作 | 基础财务 | 财务主管 | 审核员 | 管理员 |
|-----|---------|---------|-------|--------|
| 查看规则列表 | ✅ | ✅ | ✅ | ✅ |
| 新增规则 | ❌ | ❌ | ✅ | ✅ |
| 编辑规则 | ❌ | ❌ | ✅ | ✅ |
| 删除规则 | ❌ | ❌ | ❌ | ✅ |
| 启用/禁用 | ❌ | ❌ | ✅ | ✅ |

---

## 📚 相关文档

- [审核规则引擎设计文档](./AUDIT_ENGINE.md)
- [风险企业管理文档](./RISK_ENTERPRISE_PAGES.md)
- [API接口文档](./server/README.md)

---

**文档版本**: v1.0  
**最后更新**: 2025-11-30  
**维护人员**: 开发团队
