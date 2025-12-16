import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

async function checkRuleCategories() {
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
      'SELECT id, name, description, sort_order, is_active, created_at FROM rule_categories ORDER BY sort_order'
    );

    if (rows.length === 0) {
      console.log('❌ 规则分类表中没有数据\n');
    } else {
      console.log(`✅ 规则分类表中有 ${rows.length} 条数据:\n`);
      console.log('╔════════╦══════════════════════╦══════════════════════════════════════════╦══════════╗');
      console.log('║ 排序   ║ 分类名称             ║ 描述                                     ║ 状态     ║');
      console.log('╠════════╬══════════════════════╬══════════════════════════════════════════╬══════════╣');
      
      rows.forEach(row => {
        const name = row.name.padEnd(20, ' ');
        const desc = (row.description || '').substring(0, 40).padEnd(40, ' ');
        const status = row.is_active ? '启用' : '禁用';
        console.log(`║ ${String(row.sort_order).padStart(6, ' ')} ║ ${name} ║ ${desc} ║ ${status.padEnd(8, ' ')} ║`);
      });
      
      console.log('╚════════╩══════════════════════╩══════════════════════════════════════════╩══════════╝\n');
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

checkRuleCategories();
