import db from '../config/database.js';

const supportingDocumentRules = [
  {
    id: 'rule-401',
    name: '房租水电费需租赁协议',
    category: '凭证配套类规则',
    description: '房租水电费需提供租赁协议',
    rule_condition_description: '检查发票开票内容是否包含"房租、租金、水费、电费、物业费"等关键词，如包含则需提供房屋租赁协议作为附件材料',
    conditions: JSON.stringify([
      {
        field: 'category',
        operator: 'contains_any',
        value: ['房租', '租金', '水费', '电费', '物业费']
      }
    ]),
    action: 'pending_supplement',
    priority: 85,
    expense_categories: JSON.stringify(['租赁费及物业管理费']),
    is_active: true,
    created_by: 'admin-001'
  },
  {
    id: 'rule-402',
    name: '加油费需车辆协议',
    category: '凭证配套类规则',
    description: '加油费需提供车辆使用协议或行驶证',
    rule_condition_description: '检查发票开票内容是否包含"加油、汽油、柴油、燃油"等关键词，如包含则需提供车辆使用协议或行驶证作为附件材料',
    conditions: JSON.stringify([
      {
        field: 'category',
        operator: 'contains_any',
        value: ['加油', '汽油', '柴油', '燃油']
      }
    ]),
    action: 'pending_supplement',
    priority: 84,
    expense_categories: JSON.stringify(['差旅费']),
    is_active: true,
    created_by: 'admin-001'
  },
  {
    id: 'rule-403',
    name: '劳务费需劳务合同',
    category: '凭证配套类规则',
    description: '劳务费需提供劳务合同或协议',
    rule_condition_description: '检查发票开票内容是否包含"劳务费、劳务报酬、临时工"等关键词，如包含则需提供劳务合同或协议作为附件材料',
    conditions: JSON.stringify([
      {
        field: 'category',
        operator: 'contains_any',
        value: ['劳务费', '劳务报酬', '临时工']
      }
    ]),
    action: 'pending_supplement',
    priority: 83,
    expense_categories: JSON.stringify(['咨询服务费']),
    is_active: true,
    created_by: 'admin-001'
  },
  {
    id: 'rule-404',
    name: '投流广告费需合同',
    category: '凭证配套类规则',
    description: '投流广告费需提供平台投放合同或后台账单截图',
    rule_condition_description: '检查发票开票内容是否包含"投流、广告、推广、营销服务"等关键词，如包含则需提供平台投放合同或后台账单截图作为附件材料',
    conditions: JSON.stringify([
      {
        field: 'category',
        operator: 'contains_any',
        value: ['投流', '广告', '推广', '营销服务']
      }
    ]),
    action: 'pending_supplement',
    priority: 82,
    expense_categories: JSON.stringify(['投流支出', '业务宣传费']),
    is_active: true,
    created_by: 'admin-001'
  },
  {
    id: 'rule-405',
    name: '咨询培训费需合同',
    category: '凭证配套类规则',
    description: '咨询培训费需提供合同及培训证明或成果交付材料',
    rule_condition_description: '检查发票开票内容是否包含"咨询费、培训费、顾问费"等关键词，如包含则需提供合同及培训证明或成果交付材料作为附件',
    conditions: JSON.stringify([
      {
        field: 'category',
        operator: 'contains_any',
        value: ['咨询费', '培训费', '顾问费']
      }
    ]),
    action: 'pending_supplement',
    priority: 81,
    expense_categories: JSON.stringify(['咨询服务费', '主播技能提升']),
    is_active: true,
    created_by: 'admin-001'
  },
  {
    id: 'rule-406',
    name: '大额支付需银行流水',
    category: '凭证配套类规则',
    description: '金额超过2万元需提供银行流水或转账记录',
    rule_condition_description: '检查发票金额是否超过20000元，如超过则需提供银行流水或转账记录作为附件材料',
    conditions: JSON.stringify([
      {
        field: 'amount',
        operator: '>',
        value: 20000
      }
    ]),
    action: 'pending_supplement',
    priority: 80,
    expense_categories: JSON.stringify([]), // 适用于所有费用分类
    is_active: true,
    created_by: 'admin-001'
  }
];

async function addSupportingDocumentRules() {
  try {
    console.log('🚀 开始添加凭证配套类规则...\n');

    for (const rule of supportingDocumentRules) {
      // 检查规则是否已存在
      const [existing] = await db.query(
        'SELECT id FROM audit_rules WHERE id = ?',
        [rule.id]
      );

      if (existing.length > 0) {
        console.log(`⚠️  规则 ${rule.id} 已存在，跳过`);
        continue;
      }

      // 插入规则
      await db.query(
        `INSERT INTO audit_rules (
          id, name, category, description, rule_condition_description,
          conditions, action, priority, expense_categories, is_active,
          created_by, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
        [
          rule.id,
          rule.name,
          rule.category,
          rule.description,
          rule.rule_condition_description,
          rule.conditions,
          rule.action,
          rule.priority,
          rule.expense_categories,
          rule.is_active,
          rule.created_by
        ]
      );

      console.log(`✅ 成功添加规则: ${rule.id} - ${rule.name}`);
      console.log(`   分类: ${rule.category}`);
      console.log(`   动作: ${rule.action}`);
      console.log(`   优先级: ${rule.priority}`);
      console.log(`   描述: ${rule.description}`);
      console.log('');
    }

    console.log('🎉 凭证配套类规则添加完成！\n');

    // 查询并显示所有凭证配套类规则
    const [rules] = await db.query(
      `SELECT id, name, category, priority, action, is_active
       FROM audit_rules
       WHERE category = '凭证配套类规则'
       ORDER BY priority DESC`
    );

    console.log('📋 当前凭证配套类规则列表：');
    console.table(rules);

    process.exit(0);
  } catch (error) {
    console.error('❌ 添加凭证配套类规则失败:', error);
    process.exit(1);
  }
}

addSupportingDocumentRules();
