import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

async function addRuleConditionField() {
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

    // 1. 检查是否存在rule_condition_description字段
    console.log('📝 检查数据库表结构...');
    const [columns] = await connection.query(
      "SHOW COLUMNS FROM audit_rules LIKE 'rule_condition_description'"
    );

    if (columns.length === 0) {
      console.log('📝 添加 rule_condition_description 字段...');
      await connection.query(
        `ALTER TABLE audit_rules 
         ADD COLUMN rule_condition_description TEXT COMMENT '规则判断条件详细描述' AFTER description`
      );
      console.log('✅ 字段添加成功\n');
    } else {
      console.log('✅ rule_condition_description 字段已存在\n');
    }

    // 2. 更新4条业务关联性规则的判断条件描述
    const updates = [
      {
        id: 'rule-201',
        rule_condition_description: `检查发票"货物或应税劳务、服务名称"字段，是否包含以下珠宝首饰类关键词：

关键词：珠宝、首饰、黄金、铂金、钻石、翡翠、玉石、宝石、金饰、银饰、K金、玉器、珍珠

匹配逻辑：包含任意一个关键词即触发`
      },
      {
        id: 'rule-202',
        rule_condition_description: `检查发票"货物或应税劳务、服务名称"字段，是否包含以下预付卡充值类关键词：

关键词：预付卡、购物卡、储值卡、加油卡、充值卡、提货券、咖啡券、蛋糕券、洗车卡、健身卡、美容卡、会员卡充值

匹配逻辑：包含任意一个关键词即触发`
      },
      {
        id: 'rule-203',
        rule_condition_description: `检查发票"货物或应税劳务、服务名称"字段，是否包含以下奢侈品牌关键词：

关键词：LV、路易威登、Gucci、古驰、Hermes、爱马仕、Prada、普拉达、Chanel、香奈儿、Dior、迪奥、Cartier、卡地亚、Burberry、博柏利、Fendi、芬迪、Versace、范思哲

匹配逻辑：包含任意一个关键词即触发`
      },
      {
        id: 'rule-204',
        rule_condition_description: `检查发票"货物或应税劳务、服务名称"字段，是否包含以下日常生活用品关键词：

关键词：柴米油盐、大米、面粉、食用油、酱油、醋、味精、洗衣液、洗洁精、洗发水、沐浴露、牙膏、香皂、卫生纸、抽纸、毛巾、拖把、扫帚

匹配逻辑：包含任意一个关键词即触发`
      }
    ];

    console.log(`📋 准备更新 ${updates.length} 条业务关联性规则的判断条件:\n`);

    for (const update of updates) {
      const [rule] = await connection.query(
        'SELECT id, name, description FROM audit_rules WHERE id = ?',
        [update.id]
      );

      if (rule.length === 0) {
        console.log(`⚠️  规则 ${update.id} 不存在，跳过\n`);
        continue;
      }

      console.log(`\n➡️  更新规则: ${update.id} - ${rule[0].name}`);
      console.log(`   规则描述（保持不变）: ${rule[0].description}`);
      
      await connection.query(
        'UPDATE audit_rules SET rule_condition_description = ? WHERE id = ?',
        [update.rule_condition_description, update.id]
      );

      console.log(`   ✅ 判断条件已更新`);
      console.log(`   判断条件预览:\n${update.rule_condition_description.substring(0, 100)}...`);
    }

    console.log('\n\n📊 验证更新结果:\n');
    const [allRules] = await connection.query(
      `SELECT id, name, description, LEFT(rule_condition_description, 60) as condition_preview 
       FROM audit_rules 
       WHERE category = '业务关联性规则'
       ORDER BY priority DESC`
    );

    allRules.forEach((rule, index) => {
      console.log(`${index + 1}. ${rule.id} - ${rule.name}`);
      console.log(`   规则描述: ${rule.description}`);
      console.log(`   判断条件: ${rule.condition_preview}...`);
    });

    console.log(`\n✅ 业务关联性规则判断条件更新完成！\n`);

  } catch (error) {
    console.error('❌ 操作失败:', error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

addRuleConditionField();
