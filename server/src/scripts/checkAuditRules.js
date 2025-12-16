import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

async function checkAuditRules() {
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

    const [rows] = await connection.query(
      'SELECT id, name, category, description, is_active, created_at FROM audit_rules ORDER BY id'
    );

    if (rows.length === 0) {
      console.log('❌ 审核规则表中没有数据\n');
    } else {
      console.log(`✅ 审核规则表中有 ${rows.length} 条数据:\n`);
      console.log('╔════════╦═══════════════════════════╦═══════════════════╦══════════╗');
      console.log('║ 规则ID ║ 规则名称                  ║ 分类              ║ 状态     ║');
      console.log('╠════════╬═══════════════════════════╬═══════════════════╬══════════╣');
      
      rows.forEach(row => {
        const id = String(row.id).padEnd(6, ' ');
        const name = (row.name || '').substring(0, 25).padEnd(25, ' ');
        const category = (row.category || '').substring(0, 17).padEnd(17, ' ');
        const status = row.is_active ? '启用' : '禁用';
        console.log(`║ ${id} ║ ${name} ║ ${category} ║ ${status.padEnd(8, ' ')} ║`);
      });
      
      console.log('╚════════╩═══════════════════════════╩═══════════════════╩══════════╝\n');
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

checkAuditRules();
