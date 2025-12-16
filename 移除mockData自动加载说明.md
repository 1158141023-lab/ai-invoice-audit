# 移除 mockData 自动加载说明

## ✅ 已完成的修改

### 1. 规则分类配置 (RuleCategoryPage.tsx)

**修改前：**
```typescript
// 自动从 mockRuleCategories 加载数据
let loadedCategories = mockRuleCategories;
if (storedData) {
  loadedCategories = JSON.parse(storedData);
}
```

**修改后：**
```typescript
// 仅从 localStorage 加载，无数据则为空
if (storedData) {
  const loadedCategories = JSON.parse(storedData);
  setCategories(categoriesWithCount);
} else {
  console.log('📭 规则分类为空，请手动添加分类');
  setCategories([]);
}
```

**规则数量计算：**
- 修改前：从 `mockRules` 计算
- 修改后：从 `localStorage['audit_rules']` 的实际数据计算

### 2. 审核规则配置详情 (RuleFormPage.tsx)

**修改前：**
```typescript
// 失败时使用 mockData 作为后备
let categoryList = mockRuleCategories;
if (storedCategories) {
  categoryList = JSON.parse(storedCategories);
}
```

**修改后：**
```typescript
// 不再使用 mockData 后备
if (storedCategories) {
  const categoryList = JSON.parse(storedCategories);
  setCategories(activeCategories);
} else {
  console.log('📭 规则分类为空，请先在"规则分类配置"中添加分类');
  setCategories([]);
}
```

**导入清理：**
- 移除：`import { mockRuleCategories } from '../data/mockData'`

### 3. 审核规则存储 (ruleStore.ts)

**状态：** 
✅ 已经正确配置（之前已修改）

- `initRules()`: 仅从 localStorage 加载，不自动使用 mockData
- `loadDefaultRules()`: 仅在用户手动点击"加载默认规则"时加载 mockData

## 📋 当前数据加载逻辑

### 规则分类配置

```
启动应用
    ↓
检查 localStorage['ruleCategories']
    ↓
├─ 有数据 → 加载并显示
└─ 无数据 → 显示空状态
```

**用户操作：**
- 手动点击"新增分类"添加分类
- 或使用恢复工具导入预设分类

### 审核规则配置

```
启动应用
    ↓
检查 localStorage['audit_rules']
    ↓
├─ 有数据 → 加载并显示
└─ 无数据 → 显示空状态 + "加载默认规则"按钮
```

**用户操作：**
- 点击"加载默认规则"按钮（调用 `loadDefaultRules()`）
- 或手动点击"新增规则"逐条添加

## 🎯 预期行为

### 首次访问（localStorage 为空）

| 页面 | 显示 | 操作 |
|------|------|------|
| **规则分类配置** | 空列表 | 手动新增分类 |
| **审核规则配置** | 空列表 + "加载默认规则"按钮 | 点击按钮加载 |
| **规则详情页** | 规则分类下拉为空 | 提示先添加分类 |

### 有数据后

| 页面 | 显示 | 数据来源 |
|------|------|---------|
| **规则分类配置** | 已保存的分类 | localStorage |
| **审核规则配置** | 已保存的规则 | localStorage |
| **规则详情页** | 可选择的分类 | localStorage |

### 清空数据后

- 刷新页面 → 保持空状态 ✅
- 不会自动恢复 mockData ✅
- 需要手动重新加载或添加 ✅

## ⚠️ 重要说明

1. **mockData.ts 保留**
   - 文件保留用于"加载默认规则"功能
   - 只在用户手动触发时使用
   - 不会自动加载

2. **规则数量计算**
   - 基于 localStorage 中的实际规则
   - 不再依赖 mockRules
   - 动态实时统计

3. **数据完全由用户控制**
   - 首次访问不加载任何数据
   - 删除数据后不会自动恢复
   - 需要时手动加载或添加

## 🔧 如何恢复数据

### 方法1：使用"加载默认规则"按钮
1. 进入"审核规则配置"页面
2. 点击"加载默认规则"按钮
3. 加载 16 条预设规则

### 方法2：使用恢复工具
1. 打开 `restore-data.html`
2. 点击"立即恢复数据"
3. 恢复规则分类和清空规则
4. 在应用中点击"加载默认规则"

### 方法3：手动添加
1. 在"规则分类配置"中新增分类
2. 在"审核规则配置"中新增规则
3. 完全自定义配置

## ✨ 优点

- ✅ 数据完全可控
- ✅ 删除不会恢复
- ✅ 清空保持空状态
- ✅ 避免意外覆盖
- ✅ 符合用户预期

## 📝 测试检查清单

- [ ] 首次访问规则分类页面为空
- [ ] 首次访问审核规则页面为空
- [ ] 清空分类后刷新保持空状态
- [ ] 清空规则后刷新保持空状态
- [ ] 删除单条数据后刷新不恢复
- [ ] "加载默认规则"按钮正常工作
- [ ] 规则详情页分类下拉正确加载
- [ ] 规则数量统计准确
