import db from '../config/database.js';

const sellerRiskRules = [
  {
    id: 'rule-601',
    name: '虚开发票企业黑名单',
    category: '销售方风险类规则',
    description: '销售方在系统黑名单中，直接拒绝',
    rule_condition_description: '检查销售方纳税人识别号是否在风险企业管理的黑名单中（按纳税人识别号精准匹配），如在黑名单中则直接拒绝该发票',
    conditions: JSON.stringify([
      {
        field: 'seller_taxpayer_id',
        operator: 'in_blacklist',
        value: 'risk_enterprise_list',
        match_field: 'taxpayer_id',
        filter: {
          list_type: '黑名单',
          is_enabled: 1,
          status: 'active'
        }
      }
    ]),
    action: 'reject',
    priority: 99,
    expense_categories: JSON.stringify([]), // 适用于所有费用分类
    is_active: true,
    created_by: 'admin-001'
  },
  {
    id: 'rule-602',
    name: '已注销/吊销企业',
    category: '销售方风险类规则',
    description: '销售方企业已注销或吊销，且发票开具日期在注销后，拒绝',
    rule_condition_description: '检查销售方企业状态是否为"注销"、"吊销"、"吊销未注销"或"清算"，如果发票开具日期在企业状态变更日期之后，则拒绝该发票；如果发票开具日期在企业注销前，则允许通过',
    conditions: JSON.stringify([
      {
        field: 'seller_taxpayer_id',
        operator: 'in_risk_list',
        value: 'risk_enterprise_list',
        match_field: 'taxpayer_id',
        filter: {
          business_status: ['注销', '吊销', '吊销未注销', '清算'],
          is_enabled: 1,
          status: 'active'
        },
        date_check: {
          invoice_date_field: 'invoice_date',
          compare_with: 'effective_date',
          rule: 'invoice_date < effective_date ? allow : reject'
        }
      }
    ]),
    action: 'reject',
    priority: 98,
    expense_categories: JSON.stringify([]),
    is_active: true,
    created_by: 'admin-001'
  },
  {
    id: 'rule-603',
    name: '税务非正常户',
    category: '销售方风险类规则',
    description: '销售方为税务非正常户（走逃失联、税务检查中、欠税企业），拒绝',
    rule_condition_description: '检查销售方是否为税务非正常户，包括"非正常户（走逃失联）"、"税务检查中"、"欠税企业"三种情况，如符合任一情况则拒绝该发票',
    conditions: JSON.stringify([
      {
        field: 'seller_taxpayer_id',
        operator: 'in_risk_list',
        value: 'risk_enterprise_list',
        match_field: 'taxpayer_id',
        filter: {
          list_type: '黑名单',
          primary_risk_tag: ['非正常户', '走逃失联', '税务检查中', '欠税企业', '税务异常'],
          is_enabled: 1,
          status: 'active'
        }
      }
    ]),
    action: 'reject',
    priority: 97,
    expense_categories: JSON.stringify([]),
    is_active: true,
    created_by: 'admin-001'
  }
];

async function addSellerRiskRules() {
  try {
    console.log('🚀 开始添加销售方风险类规则...\n');

    for (const rule of sellerRiskRules) {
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

    console.log('\n🎉 所有销售方风险类规则添加完成！');
    console.log(`📊 共添加 ${sellerRiskRules.length} 条规则\n`);

    // 显示规则统计
    const [stats] = await db.query(`
      SELECT category, COUNT(*) as count 
      FROM audit_rules 
      GROUP BY category
      ORDER BY category
    `);
    
    console.log('📈 当前规则统计：');
    stats.forEach(stat => {
      console.log(`   ${stat.category}: ${stat.count} 条`);
    });

    console.log('\n📋 销售方风险类规则详情：');
    const [riskRules] = await db.query(`
      SELECT id, name, priority, action 
      FROM audit_rules 
      WHERE category = '销售方风险类规则'
      ORDER BY priority DESC
    `);
    
    riskRules.forEach(rule => {
      console.log(`   ${rule.id} - ${rule.name} (优先级: ${rule.priority}, 动作: ${rule.action})`);
    });

  } catch (error) {
    console.error('❌ 添加规则失败:', error);
    throw error;
  } finally {
    await db.end();
  }
}

addSellerRiskRules();
