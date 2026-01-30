import db from '../config/database.js';

async function addInvoiceItemsField() {
  try {
    console.log('🔍 检查invoice_items字段是否存在...');
    
    // 检查字段是否已存在
    const [columns] = await db.query(
      "SHOW COLUMNS FROM invoices LIKE 'invoice_items'"
    );
    
    if (columns.length > 0) {
      console.log('✅ invoice_items字段已存在');
      process.exit(0);
    }
    
    console.log('📝 添加invoice_items字段...');
    
    // 添加字段
    await db.query(`
      ALTER TABLE invoices 
      ADD COLUMN invoice_items TEXT NULL COMMENT '发票开票内容/项目名称' 
      AFTER category
    `);
    
    console.log('✅ invoice_items字段添加成功！');
    
    // 验证
    const [newColumns] = await db.query(
      "SHOW COLUMNS FROM invoices LIKE 'invoice_items'"
    );
    
    if (newColumns.length > 0) {
      console.log('✅ 验证成功，字段已添加到数据库');
    }
    
    process.exit(0);
  } catch (error) {
    console.error('❌ 添加字段失败:', error);
    process.exit(1);
  }
}

addInvoiceItemsField();
