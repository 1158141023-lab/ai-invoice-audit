import db from '../config/database.js';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

async function createExpenseMappingTable() {
  try {
    console.log('开始创建 expense_mapping 表...');
    
    // 读取SQL文件
    const sqlPath = join(__dirname, '../../../database/migrations/create_expense_mapping_table.sql');
    const sql = readFileSync(sqlPath, 'utf8');
    
    // 分割SQL语句（按分号分割，但跳过注释）
    const statements = sql
      .split(';')
      .map(s => s.trim())
      .filter(s => s.length > 0 && !s.startsWith('--'));
    
    // 执行每条SQL语句
    for (const statement of statements) {
      if (statement.toLowerCase().includes('use ')) {
        // 跳过 USE 语句，因为我们已经在连接时指定了数据库
        continue;
      }
      if (statement.trim()) {
        await db.query(statement);
        console.log('✅ 执行成功:', statement.substring(0, 50) + '...');
      }
    }
    
    console.log('✅ expense_mapping 表创建成功！');
    process.exit(0);
  } catch (error) {
    console.error('❌ 创建表失败:', error);
    process.exit(1);
  }
}

createExpenseMappingTable();
