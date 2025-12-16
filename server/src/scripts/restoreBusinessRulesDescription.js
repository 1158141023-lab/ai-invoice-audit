import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

async function restoreBusinessRulesDescription() {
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

    // 恢复为原始简短描述
    const updates = [
      {
        id: 'rule-201',
        description: '检查发票内容是否包含珠宝首饰相关关键词，与主播经营关联性弱，直接拒绝'
      },
      {
        id: 'rule-202',
        description: '检查发票内容是否为预付卡充值类型（超市卡/加油卡/快递充值/咖啡券等），直接拒绝'
      },
      {
        id: 'rule-203',
        description: '检查发票内容是否包含奢侈品牌（LV/Gucci等），需补充说明直播展示用途'
      },
      {
        id: 'rule-204',
        description: '检查发票内容是否为日常生活用品（柴米油盐/日用品），需补充证明经营用途'
      }
    ];

    console.log(`📋 准备恢复 ${updates.length} 条业务关联性规则的描述为原始版本:\n`);

    for (const update of updates) {
      const [rule] = await connection.query(
        'SELECT id, name FROM audit_rules WHERE id = ?',
        [update.id]
      );

      if (rule.length === 0) {
        console.log(`⚠️  规则 ${update.id} 不存在，跳过\n`);
        continue;
      }

      console.log(`➡️  恢复规则: ${update.id} - ${rule[0].name}`);
      
      await connection.query(
        'UPDATE audit_rules SET description = ? WHERE id = ?',
        [update.description, update.id]
      );

      console.log(`   ✅ 描述已恢复`);
      console.log(`   新描述: ${update.description}\n`);
    }

    console.log('📊 验证恢复结果:\n');
    const [allRules] = await connection.query(
      `SELECT id, name, description 
       FROM audit_rules 
       WHERE category = '业务关联性规则'
       ORDER BY priority DESC`
    );

    allRules.forEach((rule, index) => {
      console.log(`${index + 1}. ${rule.id} - ${rule.name}`);
      console.log(`   描述: ${rule.description}\n`);
    });

    console.log(`✅ 业务关联性规则描述已恢复为原始版本！\n`);

  } catch (error) {
    console.error('❌ 恢复失败:', error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

restoreBusinessRulesDescription();
