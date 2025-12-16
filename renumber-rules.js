// 重新编号规则脚本 - 将所有规则从001开始重新编号
const fs = require('fs');

// 模拟 localStorage 操作
const mockLocalStorage = {
  data: {},
  getItem(key) {
    return this.data[key] || null;
  },
  setItem(key, value) {
    this.data[key] = value;
  }
};

// 从 mockData 读取规则
const mockRulesPath = './src/data/mockData.ts';
let mockDataContent = fs.readFileSync(mockRulesPath, 'utf8');

// 提取规则数组部分
const rulesStart = mockDataContent.indexOf('export const mockRules: AuditRule[] = [');
const rulesEnd = mockDataContent.indexOf(']', rulesStart) + 1;
const rulesSection = mockDataContent.substring(rulesStart, rulesEnd);

console.log('📋 开始重新编号规则...\n');

// 解析规则（简单匹配）
const ruleMatches = rulesSection.matchAll(/{\s*id:\s*'(\d+)',\s*ruleNumber:\s*'(\d+)',/g);
const ruleIds = Array.from(ruleMatches).map(match => ({
  id: match[1],
  oldNumber: match[2]
}));

console.log(`找到 ${ruleIds.length} 条规则需要重新编号\n`);

// 生成新的编号映射
const renumberMap = {};
ruleIds.forEach((rule, index) => {
  const newNumber = String(index + 1).padStart(3, '0');
  renumberMap[rule.oldNumber] = newNumber;
  console.log(`规则 ID ${rule.id}: ${rule.oldNumber} → ${newNumber}`);
});

// 执行替换
let newContent = mockDataContent;
Object.entries(renumberMap).forEach(([oldNum, newNum]) => {
  const regex = new RegExp(`ruleNumber:\\s*'${oldNum}'`, 'g');
  newContent = newContent.replace(regex, `ruleNumber: '${newNum}'`);
});

// 保存文件
fs.writeFileSync(mockRulesPath, newContent, 'utf8');

console.log('\n✅ 规则重新编号完成！');
console.log(`📊 共更新 ${ruleIds.length} 条规则`);
console.log('💾 已保存到 mockData.ts');
console.log('\n⚠️  请刷新浏览器并点击"加载默认规则"按钮来应用更改');
