import db from '../config/database.js';

async function checkTables() {
  try {
    console.log('检查数据库中的表...\n');
    
    // 查询所有表
    const [tables] = await db.query('SHOW TABLES');
    console.log('数据库中的所有表:');
    tables.forEach(table => {
      const tableName = Object.values(table)[0];
      console.log(`  - ${tableName}`);
    });
    
    // 检查是否有费用相关的表
    console.log('\n查找费用相关的表:');
    const expenseTables = tables.filter(table => {
      const tableName = Object.values(table)[0];
      return tableName.includes('expense') || tableName.includes('mapping');
    });
    
    if (expenseTables.length > 0) {
      console.log('找到以下费用相关的表:');
      for (const table of expenseTables) {
        const tableName = Object.values(table)[0];
        console.log(`\n表名: ${tableName}`);
        const [columns] = await db.query(`DESCRIBE ${tableName}`);
        console.log('字段结构:');
        columns.forEach(col => {
          console.log(`  - ${col.Field} (${col.Type}) ${col.Null === 'NO' ? 'NOT NULL' : 'NULL'} ${col.Key ? `[${col.Key}]` : ''}`);
        });
      }
    } else {
      console.log('未找到费用相关的表');
    }
    
    process.exit(0);
  } catch (error) {
    console.error('❌ 检查失败:', error);
    process.exit(1);
  }
}

checkTables();
