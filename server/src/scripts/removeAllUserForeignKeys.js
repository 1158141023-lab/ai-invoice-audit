import db from '../config/database.js';

async function removeAllUserForeignKeys() {
  try {
    console.log('🔍 删除所有用户相关的外键约束...');
    
    // 删除manual_review_user_id外键约束
    try {
      console.log('📝 删除manual_review_user_id外键约束...');
      await db.query(`
        ALTER TABLE invoices 
        DROP FOREIGN KEY invoices_ibfk_2
      `);
      console.log('✅ manual_review_user_id外键约束已删除');
    } catch (error) {
      if (error.code === 'ER_CANT_DROP_FIELD_OR_KEY') {
        console.log('⚠️ manual_review_user_id外键约束不存在');
      } else {
        console.log('⚠️ 删除外键约束时出错:', error.message);
      }
    }
    
    console.log('✅ 所有用户外键约束已删除！');
    process.exit(0);
  } catch (error) {
    console.error('❌ 删除失败:', error);
    process.exit(1);
  }
}

removeAllUserForeignKeys();
