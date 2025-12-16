import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

async function checkExpenseCategories() {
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

    // 查询所有费用分类
    const [categories] = await connection.query(
      'SELECT id, name, parent_id FROM expense_categories ORDER BY parent_id, sort_order'
    );

    console.log(`📊 数据库中共有 ${categories.length} 个费用分类:\n`);
    
    categories.forEach((cat, index) => {
      const prefix = cat.parent_id ? '  └─ ' : '';
      console.log(`${index + 1}. ${prefix}${cat.name} (ID: ${cat.id})`);
    });
    
    console.log('\n');

  } catch (error) {
    console.error('❌ 查询失败:', error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

checkExpenseCategories();
