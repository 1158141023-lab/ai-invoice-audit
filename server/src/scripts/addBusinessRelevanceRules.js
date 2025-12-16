import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

async function addBusinessRelevanceRules() {
  let connection;

  try {
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: 'ai_invoice_audit'
    });

    console.log('✅ 已连接到数据库\n');

    // 定义业务关联性规则
    const rules = [
      {
        id: 'rule-201',
        category: '业务关联性规则',
        name: '珠宝首饰类限制',
        description: '检查发票内容是否包含珠宝首饰相关关键词，与主播经营关联性弱，直接拒绝',
        rule_type: 'business',
        priority: 90,
        is_active: true,
        conditions: {
          field: 'itemName',
          operator: 'contains_any',
          value: ['珠宝', '首饰', '黄金', '铂金', '钻石', '翡翠', '玉石', '宝石', '金饰', '银饰', 'K金', '玉器', '珍珠'],
          description: '发票货物或服务名称包含珠宝首饰类关键词'
        },
        action: 'reject',
        created_by: 'admin-001'
      },
      {
        id: 'rule-202',
        category: '业务关联性规则',
        name: '预付卡充值限制',
        description: '检查发票内容是否为预付卡充值类型（超市卡/加油卡/快递充值/咖啡券等），直接拒绝',
        rule_type: 'business',
        priority: 89,
        is_active: true,
        conditions: {
          field: 'itemName',
          operator: 'contains_any',
          value: ['预付卡', '购物卡', '储值卡', '加油卡', '充值卡', '提货券', '咖啡券', '蛋糕券', '洗车卡', '健身卡', '美容卡', '会员卡充值'],
          description: '发票货物或服务名称包含预付卡充值类关键词'
        },
        action: 'reject',
        created_by: 'admin-001'
      },
      {
        id: 'rule-203',
        category: '业务关联性规则',
        name: '奢侈品消费限制',
        description: '检查发票内容是否包含奢侈品牌（LV/Gucci等），需补充说明直播展示用途',
        rule_type: 'business',
        priority: 88,
        is_active: true,
        conditions: {
          field: 'itemName',
          operator: 'contains_any',
          value: ['LV', '路易威登', 'Gucci', '古驰', 'Hermes', '爱马仕', 'Prada', '普拉达', 'Chanel', '香奈儿', 'Dior', '迪奥', 'Cartier', '卡地亚', 'Burberry', '博柏利', 'Fendi', '芬迪', 'Versace', '范思哲'],
          description: '发票货物或服务名称包含奢侈品牌关键词'
        },
        action: 'pending',
        created_by: 'admin-001'
      },
      {
        id: 'rule-204',
        category: '业务关联性规则',
        name: '日常生活用品限制',
        description: '检查发票内容是否为日常生活用品（柴米油盐/日用品），需补充证明经营用途',
        rule_type: 'business',
        priority: 87,
        is_active: true,
        conditions: {
          field: 'itemName',
          operator: 'contains_any',
          value: ['柴米油盐', '大米', '面粉', '食用油', '酱油', '醋', '味精', '洗衣液', '洗洁精', '洗发水', '沐浴露', '牙膏', '香皂', '卫生纸', '抽纸', '毛巾', '拖把', '扫帚'],
          description: '发票货物或服务名称包含日常生活用品关键词'
        },
        action: 'pending',
        created_by: 'admin-001'
      }
    ];

    console.log(`📋 准备添加 ${rules.length} 条业务关联性规则:\n`);

    // 逐个插入规则
    for (const rule of rules) {
      console.log(`\n➕ 添加规则: ${rule.id} - ${rule.name}`);
      console.log(`   分类: ${rule.category}`);
      console.log(`   描述: ${rule.description}`);
      console.log(`   触发动作: ${rule.action === 'reject' ? '拒绝' : '待补充'}`);
      console.log(`   优先级: ${rule.priority}`);
      console.log(`   关键词数量: ${rule.conditions.value.length}`);

      try {
        await connection.query(
          `INSERT INTO audit_rules 
           (id, category, name, description, rule_type, priority, is_active, conditions, action, created_by, expense_categories)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL)`,
          [
            rule.id,
            rule.category,
            rule.name,
            rule.description,
            rule.rule_type,
            rule.priority,
            rule.is_active,
            JSON.stringify(rule.conditions),
            rule.action,
            rule.created_by
          ]
        );
        console.log(`   ✅ 添加成功`);
      } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
          console.log(`   ⚠️  规则已存在，跳过`);
        } else {
          throw error;
        }
      }
    }

    console.log('\n\n📊 最终验证 - 查询所有业务关联性规则:\n');
    const [allRules] = await connection.query(
      `SELECT id, name, category, priority, is_active, action 
       FROM audit_rules 
       WHERE category = '业务关联性规则'
       ORDER BY priority DESC`
    );

    allRules.forEach((rule, index) => {
      console.log(`${index + 1}. ${rule.id} - ${rule.name}`);
      console.log(`   优先级: ${rule.priority}, 动作: ${rule.action}, 状态: ${rule.is_active ? '启用' : '禁用'}`);
    });

    console.log(`\n✅ 业务关联性规则添加完成！共 ${allRules.length} 条规则\n`);

  } catch (error) {
    console.error('❌ 操作失败:', error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

addBusinessRelevanceRules();
