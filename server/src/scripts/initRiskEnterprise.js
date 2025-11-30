import mysql from 'mysql2/promise';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function initRiskEnterprise() {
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

    // 读取并执行风险企业表结构SQL
    const schemaPath = path.join(__dirname, '../../../database/risk_enterprise_schema.sql');
    const schemaSQL = await fs.readFile(schemaPath, 'utf-8');
    
    console.log('📝 正在创建风险企业相关表...');
    await connection.query(schemaSQL);
    console.log('✅ 风险企业表结构创建成功');

    // 扩展invoices表 - 添加风险检测字段（单独执行，忽略已存在错误）
    console.log('📝 正在扩展invoices表...');
    const alterTableSQLs = [
      "ALTER TABLE invoices ADD COLUMN supplier_in_risk_list BOOLEAN DEFAULT FALSE COMMENT '销售方是否在风险名单'",
      "ALTER TABLE invoices ADD COLUMN supplier_risk_list_type VARCHAR(50) COMMENT '销售方名单类型'",
      "ALTER TABLE invoices ADD COLUMN supplier_risk_tags JSON COMMENT '销售方风险标签'",
      "ALTER TABLE invoices ADD COLUMN supplier_risk_score INT DEFAULT 0 COMMENT '销售方风险评分'",
      "ALTER TABLE invoices ADD COLUMN supplier_risk_level VARCHAR(50) COMMENT '销售方风险等级'",
      "ALTER TABLE invoices ADD INDEX idx_supplier_in_risk_list (supplier_in_risk_list)",
      "ALTER TABLE invoices ADD INDEX idx_supplier_risk_level (supplier_risk_level)"
    ];

    for (const sql of alterTableSQLs) {
      try {
        await connection.query(sql);
      } catch (error) {
        // 忽略列或索引已存在的错误
        if (error.code === 'ER_DUP_FIELDNAME' || error.code === 'ER_DUP_KEYNAME') {
          // 字段或索引已存在，跳过
        } else {
          throw error;
        }
      }
    }
    console.log('✅ invoices表扩展完成');

    // 读取并执行风险企业初始化数据SQL
    const seedPath = path.join(__dirname, '../../../database/risk_enterprise_seed.sql');
    const seedSQL = await fs.readFile(seedPath, 'utf-8');
    
    console.log('📝 正在插入风险企业初始数据...');
    await connection.query(seedSQL);
    console.log('✅ 风险企业初始数据插入成功');

    console.log('\n🎉 风险企业管理模块初始化完成！');
    console.log('\n已创建数据表:');
    console.log('  1. risk_tag_dictionary (风险标签字典表) - 14个预置标签');
    console.log('  2. risk_enterprise_list (风险企业名单表) - 6家示例企业');
    console.log('  3. risk_enterprise_log (风险企业操作日志表)');
    console.log('  4. risk_enterprise_relation (风险企业关联记录表)');
    console.log('\n已添加示例数据:');
    console.log('  - 黑名单企业: 2家');
    console.log('  - 灰名单企业: 2家');
    console.log('  - 白名单企业: 1家');
    console.log('  - 观察名单企业: 1家');

  } catch (error) {
    console.error('❌ 风险企业模块初始化失败:', error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

initRiskEnterprise();
