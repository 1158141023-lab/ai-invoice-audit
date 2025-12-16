import db from '../config/database.js';

const amountControlRules = [
  {
    id: 'rule-501',
    name: '餐饮费单张金额控制',
    category: '金额控制类规则',
    description: '单张餐饮费发票金额超过500元需说明用餐事由和参与人员',
    rule_condition_description: '检查发票金额是否超过500元，且费用分类为"业务招待费"或包含餐饮相关内容，如超过则需提供用餐事由说明和参与人员名单',
    conditions: JSON.stringify([
      {
        field: 'amount',
        operator: '>',
        value: 500
      },
      {
        field: 'category',
        operator: 'contains_any',
        value: ['餐饮', '就餐', '饮食', '聚餐', '宴请', '招待']
      }
    ]),
    action: 'pending_supplement',
    priority: 75,
    expense_categories: JSON.stringify(['业务招待费', '差旅费']),
    is_active: true,
    created_by: 'admin-001'
  },
  {
    id: 'rule-502',
    name: '办公用品单张金额控制',
    category: '金额控制类规则',
    description: '单张办公用品发票金额超过500元需说明采购明细',
    rule_condition_description: '检查发票金额是否超过500元，且费用分类为"办公费"或包含办公用品相关内容，如超过则需提供采购明细清单',
    conditions: JSON.stringify([
      {
        field: 'amount',
        operator: '>',
        value: 500
      },
      {
        field: 'category',
        operator: 'contains_any',
        value: ['办公用品', '办公耗材', '文具', '纸张', '打印', '复印']
      }
    ]),
    action: 'pending_supplement',
    priority: 74,
    expense_categories: JSON.stringify(['办公费']),
    is_active: true,
    created_by: 'admin-001'
  },
  {
    id: 'rule-503',
    name: '加油费单张金额控制',
    category: '金额控制类规则',
    description: '单张加油费发票金额超过800元需提供车辆使用协议',
    rule_condition_description: '检查发票金额是否超过800元，且开票内容包含"加油、汽油、柴油、燃油"等关键词，如超过则需提供车辆使用协议作为附件材料',
    conditions: JSON.stringify([
      {
        field: 'amount',
        operator: '>',
        value: 800
      },
      {
        field: 'category',
        operator: 'contains_any',
        value: ['加油', '汽油', '柴油', '燃油', '成品油', '石油制品', '车用汽油', '车用柴油', '92号汽油', '95号汽油', '98号汽油', '0号柴油']
      }
    ]),
    action: 'pending_supplement',
    priority: 73,
    expense_categories: JSON.stringify(['差旅费']),
    is_active: true,
    created_by: 'admin-001'
  },
  {
    id: 'rule-504',
    name: '奢侈品高风险控制',
    category: '金额控制类规则',
    description: '单张奢侈品发票金额超过5000元标记为高风险',
    rule_condition_description: '检查发票金额是否超过5000元，且开票内容包含奢侈品关键词（高档烟酒、奢侈品牌服饰、高档化妆品、高档礼品、珠宝首饰等），如符合则标记为高风险待定',
    conditions: JSON.stringify([
      {
        field: 'amount',
        operator: '>',
        value: 5000
      },
      {
        field: 'category',
        operator: 'contains_any',
        value: [
          // 高档烟酒
          '茅台', '五粮液', '国窖', '剑南春', '洋酒', '红酒', '葡萄酒', '高档烟', '中华烟',
          // 奢侈品牌服饰
          'LV', 'GUCCI', 'PRADA', 'HERMES', 'CHANEL', 'DIOR', 'BURBERRY', 'FENDI',
          '路易威登', '古驰', '普拉达', '爱马仕', '香奈儿', '迪奥', '巴宝莉', '芬迪',
          // 高档化妆品
          'LA MER', 'SK-II', 'CPB', 'LAMER', '海蓝之谜', '雅诗兰黛', '兰蔻',
          // 珠宝首饰
          '珠宝', '首饰', '钻石', '黄金', '铂金', '翡翠', '玉石', '名表', '手表',
          // 高档礼品
          '礼品', '纪念品', '工艺品', '收藏品'
        ]
      }
    ]),
    action: 'high_risk',
    priority: 95,
    expense_categories: JSON.stringify(['业务招待费', '业务宣传费', '其他业务成本']),
    is_active: true,
    created_by: 'admin-001'
  },
  {
    id: 'rule-505',
    name: '餐饮费月度季度累计控制',
    category: '累计控制类规则',
    description: '餐饮费月累计超过5000元或季度累计超过15000元需说明',
    rule_condition_description: '统计当月或当季度餐饮费累计金额，如月累计超过5000元或季度累计超过15000元，则需提供费用明细汇总和业务说明',
    conditions: JSON.stringify([
      {
        field: 'monthly_total',
        operator: '>',
        value: 5000,
        category: '业务招待费'
      },
      {
        field: 'quarterly_total',
        operator: '>',
        value: 15000,
        category: '业务招待费'
      }
    ]),
    action: 'pending_supplement',
    priority: 72,
    expense_categories: JSON.stringify(['业务招待费']),
    is_active: true,
    created_by: 'admin-001'
  },
  {
    id: 'rule-506',
    name: '差旅费月度累计控制',
    category: '累计控制类规则',
    description: '差旅费月累计超过10000元需说明',
    rule_condition_description: '统计当月差旅费累计金额，如超过10000元，则需提供出差明细和出差审批单',
    conditions: JSON.stringify([
      {
        field: 'monthly_total',
        operator: '>',
        value: 10000,
        category: '差旅费'
      }
    ]),
    action: 'pending_supplement',
    priority: 71,
    expense_categories: JSON.stringify(['差旅费']),
    is_active: true,
    created_by: 'admin-001'
  },
  {
    id: 'rule-507',
    name: '加油费月度累计控制（按车辆）',
    category: '累计控制类规则',
    description: '单车月度加油费累计超过3000元需说明',
    rule_condition_description: '统计单个车辆当月加油费累计金额，如超过3000元，则需提供车辆使用协议和行驶里程汇总',
    conditions: JSON.stringify([
      {
        field: 'monthly_total_by_vehicle',
        operator: '>',
        value: 3000,
        category: '差旅费',
        subcategory: '加油费'
      }
    ]),
    action: 'pending_supplement',
    priority: 70,
    expense_categories: JSON.stringify(['差旅费']),
    is_active: true,
    created_by: 'admin-001'
  },
  {
    id: 'rule-508',
    name: '同品类费用增长异常预警',
    category: '异常检测类规则',
    description: '同品类费用较上月增长超过100%触发预警',
    rule_condition_description: '按费用分类统计当月费用总额，与上月同品类费用对比，如增长率超过100%，则触发预警并需提供增长原因说明',
    conditions: JSON.stringify([
      {
        field: 'monthly_growth_rate',
        operator: '>',
        value: 100,
        unit: 'percent'
      }
    ]),
    action: 'warning',
    priority: 65,
    expense_categories: JSON.stringify([]), // 适用于所有费用分类
    is_active: true,
    created_by: 'admin-001'
  }
];

async function addAmountControlRules() {
  try {
    console.log('🚀 开始添加金额控制和累计控制规则...\n');

    for (const rule of amountControlRules) {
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

      console.log(`✅ 规则 ${rule.id} - ${rule.name} 添加成功`);
    }

    console.log('\n🎉 所有金额控制和累计控制规则添加完成！');
    console.log(`📊 共添加 ${amountControlRules.length} 条规则\n`);

    // 显示规则统计
    const [stats] = await db.query(`
      SELECT category, COUNT(*) as count 
      FROM audit_rules 
      GROUP BY category
    `);
    
    console.log('📈 当前规则统计：');
    stats.forEach(stat => {
      console.log(`   ${stat.category}: ${stat.count} 条`);
    });

  } catch (error) {
    console.error('❌ 添加规则失败:', error);
    throw error;
  } finally {
    await db.end();
  }
}

addAmountControlRules();
