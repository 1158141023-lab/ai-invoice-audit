import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

async function checkAuditRulesSchema() {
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

    // 查询audit_rules表结构
    const [columns] = await connection.query(
      'DESCRIBE audit_rules'
    );

    console.log('📋 audit_rules 表结构:\n');
    columns.forEach(col => {
      console.log(`  ${col.Field} (${col.Type}) ${col.Null === 'YES' ? 'NULL' : 'NOT NULL'} ${col.Key ? `[${col.Key}]` : ''}`);
    });
    
    console.log('\n');

    // 查询一条示例数据
    const [sample] = await connection.query(
      'SELECT * FROM audit_rules LIMIT 1'
    );

    if (sample.length > 0) {
      console.log('📝 示例规则数据:\n');
      console.log(JSON.stringify(sample[0], null, 2));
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

checkAuditRulesSchema();
