import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

async function checkExpenseCategoriesTable() {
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

    // 检查expense_categories表是否存在
    const [tables] = await connection.query(
      "SHOW TABLES LIKE 'expense_categories'"
    );

    if (tables.length === 0) {
      console.log('⚠️  expense_categories表不存在\n');
      console.log('📝 创建expense_categories表...');
      
      await connection.query(`
        CREATE TABLE expense_categories (
          id VARCHAR(36) PRIMARY KEY,
          name VARCHAR(50) NOT NULL UNIQUE COMMENT '费用分类名称',
          description TEXT COMMENT '分类描述',
          usage_count INT DEFAULT 0 COMMENT '使用次数',
          is_active BOOLEAN DEFAULT TRUE COMMENT '是否启用',
          sort_order INT DEFAULT 0 COMMENT '排序顺序',
          created_by VARCHAR(36) COMMENT '创建人ID',
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          INDEX idx_is_active (is_active),
          INDEX idx_sort_order (sort_order)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='费用分类表';
      `);
      
      console.log('✅ expense_categories表创建成功\n');
    } else {
      console.log('✅ expense_categories表已存在\n');
      
      // 显示表结构
      const [columns] = await connection.query(
        "SHOW COLUMNS FROM expense_categories"
      );
      
      console.log('📋 表结构:');
      columns.forEach(col => {
        console.log(`  ${col.Field} (${col.Type}) ${col.Null === 'NO' ? 'NOT NULL' : 'NULL'} ${col.Key}`);
      });
      
      // 查询现有数据
      const [categories] = await connection.query(
        'SELECT id, name, description, usage_count, is_active, sort_order FROM expense_categories ORDER BY sort_order'
      );
      
      console.log(`\n📊 当前共有 ${categories.length} 条费用分类数据:\n`);
      categories.forEach((cat, index) => {
        console.log(`${index + 1}. ${cat.name} (${cat.id}) - 使用次数: ${cat.usage_count}, 状态: ${cat.is_active ? '启用' : '禁用'}`);
      });
    }

  } catch (error) {
    console.error('❌ 操作失败:', error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

checkExpenseCategoriesTable();
