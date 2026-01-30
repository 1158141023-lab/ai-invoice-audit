import db from '../config/database.js';

async function fixUploadUserIdConstraint() {
  try {
    console.log('🔍 检查invoices表的外键约束...');
    
    // 查看表结构
    const [createTable] = await db.query('SHOW CREATE TABLE invoices');
    console.log('当前表结构:', createTable[0]['Create Table']);
    
    // 删除外键约束（如果存在）
    try {
      console.log('📝 尝试删除upload_user_id外键约束...');
      await db.query(`
        ALTER TABLE invoices 
        DROP FOREIGN KEY invoices_ibfk_1
      `);
      console.log('✅ 外键约束已删除');
    } catch (error) {
      if (error.code === 'ER_CANT_DROP_FIELD_OR_KEY') {
        console.log('⚠️ 外键约束不存在或名称不同');
      } else {
        console.log('⚠️ 删除外键约束时出错:', error.message);
      }
    }
    
    // 修改upload_user_id字段为可空
    console.log('📝 修改upload_user_id字段为可空...');
    await db.query(`
      ALTER TABLE invoices 
      MODIFY COLUMN upload_user_id VARCHAR(36) NULL
    `);
    console.log('✅ upload_user_id字段已修改为可空');
    
    console.log('✅ 修复完成！');
    process.exit(0);
  } catch (error) {
    console.error('❌ 修复失败:', error);
    process.exit(1);
  }
}

fixUploadUserIdConstraint();
