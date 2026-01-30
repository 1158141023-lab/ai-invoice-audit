import db from '../config/database.js';

async function addAccountingStatusFields() {
  try {
    console.log('开始为 studio_tax_deductions 表添加账套进度字段...');

    // 添加 accounting_status 字段
    await db.query(`
      ALTER TABLE studio_tax_deductions 
      ADD COLUMN accounting_status ENUM('记账中', '已关闭') DEFAULT '记账中' COMMENT '账套进度' 
      AFTER remark
    `);
    console.log('✅ accounting_status 字段添加成功');

    // 添加 closed_date 字段
    await db.query(`
      ALTER TABLE studio_tax_deductions 
      ADD COLUMN closed_date DATE NULL COMMENT '关闭日期' 
      AFTER accounting_status
    `);
    console.log('✅ closed_date 字段添加成功');

    // 添加索引
    await db.query(`
      ALTER TABLE studio_tax_deductions 
      ADD INDEX idx_accounting_status (accounting_status)
    `);
    console.log('✅ 索引添加成功');

    console.log('\n✅ 所有字段添加完成！');
    process.exit(0);
  } catch (error) {
    if (error.code === 'ER_DUP_FIELDNAME') {
      console.log('⚠️  字段已存在，跳过添加');
      process.exit(0);
    } else {
      console.error('❌ 添加字段失败:', error);
      process.exit(1);
    }
  }
}

addAccountingStatusFields();
