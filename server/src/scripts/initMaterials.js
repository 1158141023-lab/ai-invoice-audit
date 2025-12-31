import mysql from 'mysql2/promise';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function initMaterials() {
  let connection;

  try {
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'ai_invoice_audit',
      multipleStatements: true
    });

    console.log('✅ 已连接到MySQL数据库');

    // 读取并执行材料表结构SQL
    const schemaPath = path.join(__dirname, '../database/materials_schema.sql');
    const schemaSQL = await fs.readFile(schemaPath, 'utf-8');
    
    console.log('📝 正在创建材料归档库表...');
    await connection.query(schemaSQL);
    console.log('✅ materials 表结构创建成功');

    // 检查是否已有初始数据，如果没有则添加一些示例模板
    const [rows] = await connection.query('SELECT COUNT(*) as count FROM materials WHERE type = "template"');
    
    if (rows[0].count === 0) {
      console.log('📝 正在插入初始示例模板数据...');
      // 插入一些示例数据（仅数据库记录，实际文件需要手动上传或后续处理）
      const initialTemplates = [
        ['私车公用协议模板.docx', 'template', '场地与资产管理', '', 'templates/car_agreement.docx', 10240, 'docx', 'admin'],
        ['房屋租赁合同标准版.docx', 'template', '场地与资产管理', '', 'templates/rent_contract.docx', 15360, 'docx', 'admin'],
        ['全职劳动合同.docx', 'template', '人员与用工管理', '', 'templates/labor_contract.docx', 12800, 'docx', 'admin'],
        ['活动策划书模板.pptx', 'template', '业务运营管理', '', 'templates/event_plan.pptx', 51200, 'pptx', 'admin'],
        ['业务真实性承诺书.pdf', 'template', '财税风控管理', '', 'templates/authenticity_commitment.pdf', 8192, 'pdf', 'admin']
      ];

      const insertSql = `
        INSERT INTO materials (name, type, category, studio_name, file_path, file_size, file_format, uploaded_by)
        VALUES ?
      `;
      
      await connection.query(insertSql, [initialTemplates]);
      console.log('✅ 初始示例数据插入成功');
    }

    console.log('\n🎉 材料归档库模块初始化完成！');

  } catch (error) {
    console.error('❌ 材料归档库模块初始化失败:', error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

initMaterials();
