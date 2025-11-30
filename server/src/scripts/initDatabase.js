import mysql from 'mysql2/promise';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function initDatabase() {
  let connection;

  try {
    // 连接到MySQL（不指定数据库）
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      multipleStatements: true
    });

    console.log('✅ 已连接到MySQL服务器');

    // 读取并执行schema.sql
    const schemaPath = path.join(__dirname, '../../../database/schema.sql');
    const schemaSQL = await fs.readFile(schemaPath, 'utf-8');
    
    console.log('📝 正在创建数据库表结构...');
    await connection.query(schemaSQL);
    console.log('✅ 数据库表结构创建成功');

    // 读取并执行seed.sql
    const seedPath = path.join(__dirname, '../../../database/seed.sql');
    const seedSQL = await fs.readFile(seedPath, 'utf-8');
    
    console.log('📝 正在插入初始数据...');
    await connection.query(seedSQL);
    console.log('✅ 初始数据插入成功');

    console.log('\n🎉 数据库初始化完成！');
    console.log('\n默认管理员账号:');
    console.log('  用户名: admin');
    console.log('  密码: admin123');

  } catch (error) {
    console.error('❌ 数据库初始化失败:', error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

initDatabase();
