import db from '../config/database.js';

async function addPaidTaxField() {
  try {
    console.log('开始添加 paid_tax 字段到 studio_tax_deductions 表...');

    // 添加 paid_tax 字段
    await db.query(`
      ALTER TABLE studio_tax_deductions 
      ADD COLUMN paid_tax DECIMAL(15, 2) DEFAULT 0 COMMENT '年度累计已缴个税' 
      AFTER tax_amount
    `);
    console.log('✅ paid_tax 字段添加成功');

    console.log('✅ 所有字段添加完成！');
    process.exit(0);
  } catch (error) {
    console.error('❌ 添加字段失败:', error.message);
    process.exit(1);
  }
}

addPaidTaxField();
