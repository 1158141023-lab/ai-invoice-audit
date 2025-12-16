import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

async function deleteTestRules() {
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

    // 先查询要删除的规则
    const [rulesToDelete] = await connection.query(
      `SELECT id, name, category FROM audit_rules 
       WHERE id IN ('rule-001', 'rule-002', 'rule-003', 'rule-004', 'rule-005', 
                    'rule-006', 'rule-007', 'rule-008', 'rule-009', 'rule-010')
       ORDER BY id`
    );

    if (rulesToDelete.length === 0) {
      console.log('❌ 未找到要删除的测试规则\n');
      return;
    }

    console.log(`📋 将要删除以下 ${rulesToDelete.length} 条测试规则:\n`);
    rulesToDelete.forEach((rule, index) => {
      console.log(`  ${index + 1}. ${rule.id} - ${rule.name} (${rule.category})`);
    });
    console.log('');

    // 执行删除
    const [result] = await connection.query(
      `DELETE FROM audit_rules 
       WHERE id IN ('rule-001', 'rule-002', 'rule-003', 'rule-004', 'rule-005', 
                    'rule-006', 'rule-007', 'rule-008', 'rule-009', 'rule-010')`
    );

    console.log(`✅ 已成功删除 ${result.affectedRows} 条测试规则\n`);

    // 显示剩余的规则
    const [remainingRules] = await connection.query(
      'SELECT id, name, category FROM audit_rules ORDER BY id'
    );

    console.log(`📊 删除后剩余 ${remainingRules.length} 条审核规则:\n`);
    remainingRules.forEach((rule, index) => {
      console.log(`  ${index + 1}. ${rule.id} - ${rule.name} (${rule.category})`);
    });
    console.log('');

  } catch (error) {
    console.error('❌ 删除失败:', error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

deleteTestRules();
