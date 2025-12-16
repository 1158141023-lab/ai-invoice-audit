import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

async function searchRuleByNumber() {
  const searchTerm = '001da0010';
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
    console.log(`🔍 搜索包含 "${searchTerm}" 的规则...\n`);

    // 查询所有可能匹配的规则
    const [rows] = await connection.query(
      `SELECT id, name, category, description, created_at 
       FROM audit_rules 
       WHERE id LIKE ? OR id = ?
       ORDER BY created_at DESC`,
      [`%${searchTerm}%`, searchTerm]
    );

    if (rows.length === 0) {
      console.log(`❌ 未找到包含 "${searchTerm}" 的规则\n`);
      
      // 显示所有规则的ID
      console.log('📋 当前数据库中的所有规则ID:\n');
      const [allRules] = await connection.query(
        'SELECT id, name FROM audit_rules ORDER BY id'
      );
      allRules.forEach((rule, index) => {
        console.log(`  ${index + 1}. ${rule.id} - ${rule.name}`);
      });
    } else {
      console.log(`✅ 找到 ${rows.length} 条匹配的规则:\n`);
      rows.forEach((rule, index) => {
        console.log(`${index + 1}. ID: ${rule.id}`);
        console.log(`   名称: ${rule.name}`);
        console.log(`   分类: ${rule.category}`);
        console.log(`   描述: ${rule.description}`);
        console.log(`   创建时间: ${rule.created_at}`);
        console.log('');
      });
    }

  } catch (error) {
    console.error('❌ 查询失败:', error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

searchRuleByNumber();
